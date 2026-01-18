// require function is the build-in func use to load and include external modules or files into the current script
const fs = require("fs"); //to read the HTML files
const http = require("http"); //turns laptop into a web server
const url = require("url"); //help server to understand the address you type in

// before this the data in data.json is text [string]

const data = fs.readFileSync(`${__dirname}/dev-data/data.json`, "utf-8");
//sync - stop everything else and wait untill this file is completely read before moving to next line of code
//${__dirname} - automatically fills the full address of the folder where index.js is
// utf-8 - converts the binay into the text

const dataObj = JSON.parse(data); //json.parse - build in func covert json string into the array

const tempOverview = fs.readFileSync(
  `${__dirname}/templates/template-overview.html`,
  "utf-8",
); //main page

const tempCard = fs.readFileSync(
  `${__dirname}/templates/template-card.html`,
  "utf-8",
); //the indivisual bike box

const tempProduct = fs.readFileSync(
  `${__dirname}/templates/template-product.html`,
  "utf-8",
); //you see when you click the bike

const replaceTemplate = (temp, product) => {
  let output = temp.replace(/{%PRODUCTNAME%}/g, product.productName); // /g -  stands for global - it will find every single match in the entire file

  output = output.replace(/{%IMAGE%}/g, product.image);
  output = output.replace(/{%PRICE%}/g, product.price);
  output = output.replace(/{%ID%}/g, product.id);
  output = output.replace(/{%DESCRIPTION%}/g, product.description);
  // Adding category replacement so the labels show up correctly
  output = output.replace(/{%CATEGORY%}/g, product.category);

  return output;
};

// SERVER
const server = http.createServer((req, res) => {
  const { query, pathname } = url.parse(req.url, true);

  // Homepage / Overview
  if (pathname === "/" || pathname === "/overview") {
    res.writeHead(200, { "Content-type": "text/html" });
    const cardsHtml = dataObj
      .map((el) => replaceTemplate(tempCard, el))
      .join("");
    const output = tempOverview.replace("{%PRODUCT_CARDS%}", cardsHtml);
    res.end(output);

    // Category Route (Handles the filtering for Commuter, Touring, etc.)
  } else if (pathname === "/category") {
    res.writeHead(200, { "Content-type": "text/html" });

    // Filter bikes based on the 'type' in the URL (e.g., ?type=Commuter)
    const filteredBikes = dataObj.filter((el) => el.category === query.type);

    const cardsHtml = filteredBikes
      .map((el) => replaceTemplate(tempCard, el))
      .join("");

    const output = tempOverview.replace("{%PRODUCT_CARDS%}", cardsHtml);
    res.end(output);

    // Product page
  } else if (pathname === "/product") {
    res.writeHead(200, { "Content-type": "text/html" });

    // Find product by matching the ID correctly
    const product =
      dataObj.find((el) => String(el.id) === query.id) || dataObj[query.id];

    if (product) {
      const output = replaceTemplate(tempProduct, product);
      res.end(output);
    } else {
      res.writeHead(404, { "Content-type": "text/html" });
      res.end("<h1>Bike not found! Check your ID links.</h1>");
    }

    // CSS Route
  } else if (pathname === "/style.css") {
    res.writeHead(200, { "Content-type": "text/css" });
    const css = fs.readFileSync(`${__dirname}/style.css`, "utf-8");
    res.end(css);
  } else {
    res.writeHead(404);
    res.end("Page not found!");
  }
});

server.listen(8000, "127.0.0.1", () => {
  console.log("🏍️ Athuu Bikesss is live on http://127.0.0.1:8000");
});
