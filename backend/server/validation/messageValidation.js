const { body } = require('express-validator');

const messageValidationRules = [
  body('sender')
    .trim()
    .notEmpty()
    .withMessage('Sender is required'),
  body('text')
    .trim()
    .notEmpty()
    .withMessage('Text is required')
    .isLength({ max: 500 })
    .withMessage('Text must not exceed 500 characters')
];

module.exports = { messageValidationRules };
