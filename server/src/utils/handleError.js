export function handleError(err, res) {
  

    //dupllicate code -11000
  if (err.code === 11000) {
    return res.status(409).json({ message: 'That value is already in use.' });
  }
  

  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }
  

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id.' });
  }

  console.log(err);
  res.status(500).json({ message: 'Something went wrong on the server.' });
}