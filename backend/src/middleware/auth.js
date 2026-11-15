import jwt from "jsonwebtoken";

export function requireLogin(req,res,next){
    const header = req.headers.authorization || "";
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if(!token){
        return res.status(401).json({message: "Anda Belum Log-In"})
    }

    try{
        req.user=jwt.verify(token,process.env.JWT_SECRET);
        next();
    } catch(error) {
        return res.status(401).json({message: "Token telah berakhir"});
    }
}

export function requireAdmin(req, res, next){
    requireLogin(req, res, () => {
        if(req.user.role !== 'admin'){
            return res.status(403).json({message: "Anda tidak memiliki akses"});
        }

        next();
    })
}