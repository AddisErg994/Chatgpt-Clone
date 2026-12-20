export const errorHandler = (err, req, res, next) => {
    // let customError = {
    //     statusCode: err.statusCode || status.INTERNAL_SERVER_ERROR,
    //     message: err.message || 'Something went wrong, please try again later',
    // };

  console.error('Error in request:', err.message);
  return res.status(err.statusCode || 500).json({
    status: 'false', 
    message: err.message || 'Something went wrong, please try again later',
});
}