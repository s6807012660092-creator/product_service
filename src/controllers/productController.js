const db = require('../config/db');
const asyncHandler = require('../middleware/asyncHandler');

const columns = 'id, name, description, price, stock, category, created_at, updated_at';
const isValidId = (value) => /^[1-9]\d*$/.test(String(value)) && Number.isSafeInteger(Number(value));
const badRequest = (res, message) => res.status(400).json({ error: message });

function validateProduct(body, partial = false) {
  const allowed = ['name', 'description', 'price', 'stock', 'category'];
  if (!body || typeof body !== 'object' || Array.isArray(body)) return 'Expected a JSON object';
  const keys = Object.keys(body);
  if (keys.some((key) => !allowed.includes(key))) return 'Unknown product field';
  if (partial && keys.length === 0) return 'Supply at least one field';
  for (const field of ['name', 'price', 'stock', 'category']) {
    if (!partial && body[field] === undefined) return `${field} is required`;
  }
  for (const field of ['name', 'category']) {
    if (body[field] !== undefined && (typeof body[field] !== 'string' || !body[field].trim() || body[field].length > (field === 'name' ? 150 : 100))) {
      return `${field} must be a non-empty string of valid length`;
    }
  }
  if (body.description !== undefined && body.description !== null && typeof body.description !== 'string') {
    return 'description must be a string or null';
  }
  if (body.price !== undefined && (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price < 0 || body.price > 99999999.99 || Math.round(body.price * 100) / 100 !== body.price)) {
    return 'price must be a non-negative number with at most two decimals';
  }
  if (body.stock !== undefined && (!Number.isSafeInteger(body.stock) || body.stock < 0 || body.stock > 4294967295)) {
    return 'stock must be a non-negative integer';
  }
  return null;
}

exports.list = asyncHandler(async (req, res) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100 || (page - 1) * limit > 2147483647) {
    return badRequest(res, 'page must be >= 1 and limit must be between 1 and 100');
  }
  const params = [];
  const where = [];
  if (req.query.category !== undefined) {
    if (typeof req.query.category !== 'string') return badRequest(res, 'Invalid category');
    where.push('category = ?');
    params.push(req.query.category);
  }
  if (req.query.search !== undefined) {
    if (typeof req.query.search !== 'string') return badRequest(res, 'Invalid search');
    where.push('name LIKE ?');
    params.push(`%${req.query.search}%`);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [[{ total }]] = await db.query(`SELECT COUNT(*) AS total FROM products ${whereSql}`, params);
  const [data] = await db.query(
    `SELECT ${columns} FROM products ${whereSql} ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit]
  );
  res.json({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
});

exports.getOne = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return badRequest(res, 'Invalid product ID');
  const [rows] = await db.query(`SELECT ${columns} FROM products WHERE id = ?`, [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Product not found' });
  res.json({ data: rows[0] });
});

exports.create = asyncHandler(async (req, res) => {
  const error = validateProduct(req.body);
  if (error) return badRequest(res, error);
  const { name, description = null, price, stock, category } = req.body;
  const [result] = await db.query(
    'INSERT INTO products (name, description, price, stock, category) VALUES (?, ?, ?, ?, ?)',
    [name.trim(), description, price, stock, category.trim()]
  );
  const [rows] = await db.query(`SELECT ${columns} FROM products WHERE id = ?`, [result.insertId]);
  res.status(201).location(`/api/products/${result.insertId}`).json({ data: rows[0] });
});

exports.update = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return badRequest(res, 'Invalid product ID');
  const error = validateProduct(req.body, true);
  if (error) return badRequest(res, error);
  const fields = Object.keys(req.body);
  const values = fields.map((field) => ['name', 'category'].includes(field) ? req.body[field].trim() : req.body[field]);
  const [result] = await db.query(
    `UPDATE products SET ${fields.map((field) => `${field} = ?`).join(', ')} WHERE id = ?`,
    [...values, req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ error: 'Product not found' });
  const [rows] = await db.query(`SELECT ${columns} FROM products WHERE id = ?`, [req.params.id]);
  res.json({ data: rows[0] });
});

exports.remove = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return badRequest(res, 'Invalid product ID');
  const [result] = await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ error: 'Product not found' });
  res.status(204).send();
});
