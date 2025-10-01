import jwt from 'jsonwebtoken';
import config from '../config/index.js';

/**
 * Generates a JWT and sets it as an httpOnly cookie in the response.
 * @param {string} userId - The user's ID to be included in the JWT payload.
 * @param {import('express').Response} res - The Express response object.
 */
const generateTokenAndSetCookie = (userId, res) => {
  const token = jwt.sign({ id: userId }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });

  res.cookie('token', token, {
    httpOnly: true, // Prevents client-side JS from accessing the cookie, mitigating XSS attacks.
    secure: config.env === 'production', // Cookie is only sent over HTTPS in production.
    sameSite: 'strict', // Mitigates CSRF attacks.
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days, matches token expiration.
  });
};

export default generateTokenAndSetCookie;
