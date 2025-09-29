import express from "express";
import bodyParser from "body-parser";
import pg from "pg";


const app = express();
const port = 3000;


app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));


const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "permalist",
  password: "Testing1",
  port: 5432,
});
db.connect();


async function getData() {
  const result = await db.query(" select * from items order by id; ");
  return result.rows;
}


let items = [
//  { id: 1, title: "Buy milk" },
//  { id: 2, title: "Finish homework" },
];


app.get("/", async (req, res) => {

  items = await getData();

  res.render("index.ejs", {
    listTitle: "Today",
    listItems: items,
  });
});


app.post("/add", async (req, res) => {
  const newItem = req.body.newItem;

  try {
    await db.query("insert into items (title) select $1",[newItem]);
    res.redirect("/");
  } catch (err) {
    console.log(err);
  }
});


app.post("/edit", async (req, res) => {
  const newItem = req.body.updatedItemTitle;
  const newID = parseInt(req.body.updatedItemId);

  try {
    await db.query("update items set title = $1 where id = $2", [newItem, newID]);
    res.redirect("/");
  } catch (err) {
    console.log(err);
  }
});


app.post("/delete", async (req, res) => {
  const newID = parseInt(req.body.deleteItemId);

  try {
    await db.query("delete from items where id = $1", [newID]);
    res.redirect("/");
  } catch (err) {
    console.log(err);
  }  
});


app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
