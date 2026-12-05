/* Hostinger Passenger entry (PassengerStartupFile server.js) */
const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

process.env.NODE_ENV = 'production';
process.chdir(__dirname);

const app = next({
  dev: false,
  dir: __dirname,
});
const handle = app.getRequestHandler();
const port = parseInt(process.env.PORT, 10) || 3000;
const hostname = process.env.HOSTNAME || '0.0.0.0';

app
  .prepare()
  .then(() => {
    createServer((req, res) => {
      const parsedUrl = parse(req.url, true);
      handle(req, res, parsedUrl);
    }).listen(port, hostname, (err) => {
      if (err) {
        console.error(err);
        process.exit(1);
      }
      console.log(`BMC commerce ready on ${hostname}:${port}`);
    });
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
