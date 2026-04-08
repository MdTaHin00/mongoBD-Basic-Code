const express = require('express')
const app = express()
const cors = require('cors')
const dotenv = require('dotenv').config()
const port = process.env.PORT
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');


//! middleware
app.use(express.json());
app.use(cors());



const uri = process.env.MONGOBD_URL;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();

    //! create database 
    const db = client.db("book-management-project")

    //!  create collection
    const booksCollection = db.collection("books");

    //! add post method
    app.post("/books", async (req, res) => {
      const bookData = req.body;

      try {
        const users = await booksCollection.insertOne(bookData)
        res.json(users)
        res.status(202).json({ message: "Insert data successfully" })
      } catch (error) {
        res.status(404).json({ message: "Failed Insert Your Data" })
      }
    })


    //! all books display 
    app.get("/books", async (req, res) => {
      //* query kola var received
      const { page, limit, genre, minYear, maxYear, author, minPrice, maxPrice, sortBy, order, search } = req.query;


      try {
        //! page method 
        //* max page 1 hova     
        const currentPage = Math.max(1, parseInt(page) || 1)
        //* ak page koyta data thakva 
        const perPage = parseInt(limit) || 10;
        const skip = (currentPage - 1) * perPage;


        //! query search method 

        //* akadik var oper search hova tai filter ka object nece
        const filter = {}

        //? title & description oper search
        if (search) {
          filter.$or = [
            //* $regex -> kesar oper search hova 
            //* $options:"i" -> search data small letter kola
            { title: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } }
          ]
        }

        //? genre deya search 
        //* filter a moda genre patano kas
        if (genre)  filter.genre = genre


        //? minYear & maxYear oper search 
        if (minYear || maxYear) {
          //* publishedYear -> ar data filter moda patano kas
          filter.publishedYear = {
            //* minYear thakaly bro hoya asa
            ...(minYear && { $gte: parseInt(minYear) }),
            //* maxYear thakaly choto hoya asa
            ...(maxYear && { $lte: parseInt(maxYear) })
          }
        }

        //? author search
        if (author) filter.author = { $regex: author, $options: "i" };
       
      //? minPrice & maxPrice search 
        if (minPrice || maxPrice) {
          //* price -> ar data filter moda patano kas
          filter.price = {
            ...(minPrice && { $gte: parseInt(minPrice) }),
            ...(maxPrice && { $lte: parseInt(maxPrice) })
          }
        }

        //!  sort method
        const sortOptions = {
          //* sortBy -> sortBy oper sort hova na hoy "title" ar oper
          //* order === "desc" -> order = "desc" thakla 
          //* -1 -> choto to bro
          //* 1 -> bro to choto
          [sortBy || "title"]: order === 'desc' ? -1 : 1
        }

        //* Promise.all ->  performations vlo hova tai 
        const[books,totalBooks] = await Promise.all([booksCollection.find(filter).sort(sortOptions).skip(skip).limit(perPage).toArray(), 
          booksCollection.countDocuments(filter)]);

       //?  totalPage method
        const totalPage = Math.ceil(totalBooks / perPage)
  
       res.json({books:books,totalBooks:totalBooks,totalPage:totalPage,currentPage:currentPage})

      } catch (error) {
        res.status(404).json({ message: error })
      }

    })


  //!  get book by id and display
   app.get('/books/:id', async(req,res) =>{
        const bookId = req.params.id ;

        try {
          //* ObjectId -> mongoBd code 
          //* _id:now.ObjectId -> mongoBD data base a id 
          const book = await booksCollection.findOne({_id:new ObjectId(bookId)})
          if(!book){
            return res.status(404).json({message:"Book Not Found"})
          }
          res.json(book)
        } catch (error) {
         res.status(404).json({error:error}) 
        }
   })  

  //! update a single book (PUT) 
  app.put('/books/:id', async(req,res)=>{
    const {id} = req.params

    try {
      //*  $set:req.body -> update data set kola
       const updateBook = await booksCollection.updateOne({_id:new ObjectId(id)} , {$set:req.body})

       res.json(updateBook)
    } catch (error) {
      res.status(404).json({error:error.massage})
    }
  })


  //!  delete a single book
  app.delete("/books/:id", async(req,res)=>{
     const id = req.params.id

     try {
       const deleteBook = await booksCollection.deleteOne({_id:new ObjectId(id)})

       res.status(200).json({ delete:deleteBook,message:"Book Deleted SuccessFully"})
     } catch (error) {
       res.status(404).json({message:"Book Not found"})
     }
  })

    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    //!
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Hello World!')
})
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

// mdtahinhassanjihad_db_user
// eMhHHBkWQN9d1EfA 