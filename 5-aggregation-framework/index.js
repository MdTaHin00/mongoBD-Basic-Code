const express = require('express')
const app = express()
const port = 3000
const { MongoClient, ServerApiVersion } = require('mongodb');




      //!  mongoBD database connection
const uri = "mongodb://mdtahinhassanjihad_db_user:m72iV0Iy1Z3mWV4y@ac-dkxp5cx-shard-00-00.i6g52mk.mongodb.net:27017,ac-dkxp5cx-shard-00-01.i6g52mk.mongodb.net:27017,ac-dkxp5cx-shard-00-02.i6g52mk.mongodb.net:27017/?ssl=true&replicaSet=atlas-9cbl4d-shard-0&authSource=admin&appName=aggregation-framework";
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    //!
    // strict: true,
    deprecationErrors: true,
  }
});
async function run() {
  try {
    await client.connect();

     //!  create dataBase name
     const db = client.db("aggregation-framework")

     //! create collections name 
     const salesCollection = db.collection("sales");
     //* another
     const regionsCollection = db.collection("regions")
     
//      regionsCollection.insertMany([
//     {"regionId":"North","regionName":"Northern Region"},
//     {"regionId":"South","regionName":"Southern Region"},
//     {"regionId":"East","regionName":"Eastern Region"},
//     {"regionId":"West","regionName":"Western Region"}
// ])

//! total data 
//* countDocuments -> total data check
const totalDocuments = await salesCollection.countDocuments()
//  console.log(totalDocuments);
  
 //! distinct()
 //* salesCollection data base a region a unique value asva
 const distinctRegions = await salesCollection.distinct("region")
//  console.log(distinctRegions);


//! aggregate() -> Pipeline Stages best use wey
//? $match,$group,$sort,$project,$limit 
//? projon hola $unwind use kola 


    //!  aggregate() -> Pipeline Stages
    //* aggregate() ->  multiple array of object hoy search kola
const result = await salesCollection.aggregate([
//? mongoBD data base create code 
//* data filter kola show
  {
    //* $match -> ki ki data year 2023 aca ta show kola
    $match:
      {
        year: 2023
      }
  },{
    //* $group -> anno collection a value add kola
    $group:
      {
        //* _id:"$region" -> id hesaba $region collection value asva
        _id: "$region",
        totalSales: {
          //* $sum: "$amount" -> jadar $region value sam,tadear data amount jok kola show 
          $sum: "$amount"
        }
      }
  },{
    //* $sort -> data choto / bro show kola
    $sort:
      {
        //* -1 -> bro to choto
        totalSales: -1
      }
  },{
    //* $project -> kon value show hava ta kas kola
    $project:
      {
        //* _id:0 -> id show/display hova na 
        _id: 0
        //* $customer:1 -> customer data show hova
        //  ,"$customer": 1
      }
  },{
    //* $limit -> koy ta data show/display hova 
    $limit:
    //* 4 -> 4 data show hova
      4
  }
 ]).toArray()
// console.log(result);


   //! aggregate()  $lookup method 
   //? $lookup -> collection join kola
  //! group,lookup
  const userResult = await salesCollection.aggregate([
  {
    //* $group -> anno collection a value add kola
    $group:
      {
        _id: "$region",
        totalSales: {
          $sum: "$amount"
        }
      }
  },
  {
    //*  $lookup -> collection join collection
    $lookup:
      {
        //* from: -> ja collection sata join hova tar name
        from: "regions",
        //* localField: -> second level var
        //* "_id" -> $group property _id
        localField: "_id",
        //* foreignField -> ja collection join korce tar any var name 
        //* "regionId" -> regions collection regionsId
        foreignField: "regionId",
        //* as -> ja name collection join hova 
        as: "regionInfo"
      }
  }
]).toArray();
// console.log(userResult);


//! unwind,group,match,project
const unwindResult = salesCollection.aggregate([
  {
    //* $match -> ki ki data year = 2023 ta show kola
    $match:
      {
        year: 2023
        // region:"North" double var oper match
      } 
  },
  {
     //* $project -> kon value show hava ta kas kola
    $project:
      {
       //* $customer:1 -> customer data show hova
        customer: 1,
        transactions: 1
      }
  },
  {
    //* $unwind -> array ar data akta akta kola show kola
    $unwind:
      {
        //* path -> jar oper unwind kola hova tar name
        //* "transactions" -> transactions atar object data akta akta kola show kola
        path: "$transactions"
      }
  },
  {
    //* $group -> anno collection a value add kola
    $group:
      {
        //* "$transactions.item" -> transactions ar object ar item var id hesava asva
        _id: "$transactions.item",
        totalSales: {
          $sum: "$transactions.amount"
        }
      }
  }
]).toArray()


await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    //! 
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('aggregation framework server')
})
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

// mdtahinhassanjihad_db_user
// m72iV0Iy1Z3mWV4y