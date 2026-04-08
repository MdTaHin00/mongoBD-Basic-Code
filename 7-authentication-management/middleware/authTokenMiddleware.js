
//! jsonwebtoken npm require
const jwt = require('jsonwebtoken')

const verifyToken = (req,res,next)=>{
    //* postman thaka token received kola
    const authHeader = req.headers.authorization
  
    //* token ar space and Bearer remove kola string data convet kora
    const token = authHeader && authHeader.split(' ')[1];

    if(!token){
        res.status(404).json({message:"Token not received! Unauthenticated Token"})
    }

    //* verify -> jwt npm code ja token verify kola
    jwt.verify(token,process.env.SECRET_KEY,(err,user) => {
        if(err){
            return res.status(404).json({message:"Invalid Token"})
        }
        req.user = user

        //? middleware function tai next()
        next();
    })
}


const authorizeRole = (...roles) =>{
    return (req,res,next)=>{
        //* includes(req.user.role)-> moda user aca ki na
        if(!roles.includes(req.user.role)){
            return res.status(404).json({message:"You're not allowed access here"})
        }
        next()
    }
}

//* akadik value patavo tai object{}
module.exports={
    verifyToken,
    authorizeRole
}