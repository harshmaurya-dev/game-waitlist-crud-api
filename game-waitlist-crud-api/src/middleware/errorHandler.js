export const notFoundHandler = (req, res) => res.status(404).json({
  success: false,
  message: `Route ${req.method} ${req.originalUrl} was not found.`,
  data: null
});

export const errorHandler = (error, req, res, next) => {
  void req;
  void next;

  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON request body.',
      data: null
    });
  }

  console.error(error);
  return res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred. Please try again.',
    data: null
  });
};
