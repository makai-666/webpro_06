const aedes = require('aedes')();
const server = require('node:net').createServer(aedes.handle);
const port = 1883;

server.listen(port, 'localhost', function () {
  console.log('server started and listening on port', port);
});
