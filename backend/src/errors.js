export class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}

export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: "接口不存在"
  });
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  req.log.error(
    {
      err,
      path: req.originalUrl
    },
    "请求处理失败"
  );
  res.status(statusCode).json({
    success: false,
    message: err.message || "服务器内部错误"
  });
};
