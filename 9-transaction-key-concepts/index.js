const express = require('express')
const app = express()
const cors = require('cors')
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const port = 3000


//! middleware 
app.use(express.json());
app.use(cors())

//! mongoBD Data base connection

const uri = "mongodb://mdtahinhassanjihad_db_user:zOyKsywxk5oluh1t@ac-nznw9ja-shard-00-00.ju8o6ul.mongodb.net:27017,ac-nznw9ja-shard-00-01.ju8o6ul.mongodb.net:27017,ac-nznw9ja-shard-00-02.ju8o6ul.mongodb.net:27017/?ssl=true&replicaSet=atlas-sbol5u-shard-0&authSource=admin&appName=transaction-key-concepts";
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

    //!  create Database
    const db = client.db("transaction");

    //! create collection
    const accountCollection = db.collection("accounts");
    const transactionCollection = db.collection("transactions")

    // add accountCollection value 
    //  await accountCollection.insertMany([
    //     {accountHolder:"jihad",account:1200},
    //     {accountHolder:"Joy Hossan",account:1000},
    //  ])


    //* send money to user account
    app.post("/transfer", async (req, res) => {
      const { fromAccountId,toAccountId,amount } = req.body

      if (!fromAccountId || !toAccountId || !amount) {
        return res.status(400).json({
          error: "All data are required"
        })
      }
      //! ai database session start kola
      const session = client.startSession()

      try {
        //? withTransaction -> data Transaction kolar jono withTransaction function
        await session.withTransaction(async () => {

          //! step:1 withdraw founds from sender account (first operation) /
          //* jar account thaka balance transfer hava tar kas
          const withdrawResult = await accountCollection.updateOne(
            {
              _id: new ObjectId(fromAccountId),
              //* mongoBD datar balance thaka amount data choto hava
              balance: { $gte: amount }
            },
            {
              //* ja amount patano hova ta caykay neya hova
              $inc: { balance: - amount }
            },
            //* session: -> amar session call kola
            { session: session }
          )
          if (!withdrawResult.modifiedCount !== 1) {
            console.log("Insufficient funds. Transaction failed.");
          }

          //! step-2: ja data received korva tar kas (second operation)
          await accountCollection.updateOne(
            //* toAccountId -> ja data received korva tar id
            { _id: new ObjectId(toAccountId) },
            //* ja amount patava ta add kola 
            { $inc: { balance: amount } },
            //* session: -> amar session call kola
            { session: session }
          )

          //! step-3: create data (transactionCollection) collection store kola  (third operation)
          await transactionCollection.insertOne(
            {
              //* jar data patava tar dataBase id
              from: new ObjectId(fromAccountId),
              //* ja data received korva tar dataBase id
              to: new ObjectId(toAccountId),
              //* ja amount transfer korva sata 
              amount: amount,
              timeStamp: new Date()
            },
            //* session: -> amar session call kola
            { session: session }
          )
        })
        res.status(200).json({ message: "Transaction SuccessFully" })
      } catch (error) {
        res.status(404).json({ error: "transaction failed" })
      } finally {
        //! session end code 
         await session.endSession();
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



app.get("/", (req, res) => {
  res.send(" transaction key concepts server running...");
})
app.listen(port, () => {
  console.log(`${port} server listening`);
})

// mdtahinhassanjihad_db_user
// zOyKsywxk5oluh1t