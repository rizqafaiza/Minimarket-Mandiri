import {useState} from 'react'

export default function LogInForm (){
    const [isRegister, setisRegister] = useState(false);
    const [error, setError] = useState("")

    const [form, setForm] = useState({
        nama:"",
        email:"",
        password:"",
        konfirpassword:""
    })

    function handleChange(e){
        const {name, value}= e.target
        setForm({...form, [name]:value})
    }

    function handleSubmit(e){
        e.preventDefault();

        if(isRegister){
            if(form.password !== form.konfirpassword){
                setError("password dan konfirmasi password tidak cocok");
                return;
            }
        } else {
            const {email, password} = form;
        }

        setError("");
    }

    function toggleMode(){
        setisRegister(!isRegister);
        setForm({
            nama:"",
            email:"",
            password:"",
            konfirpassword:""
        })
    }

    return(
        <div style={{minHeight:"100vh",
                    padding:"20px",
                    boxSizing:"border-box",
                    display:"flex",
                    flexDirection:"column",
                    alignItems:"center",
                    justifyContent:"center"
                    }}>
            <h2>{isRegister? "Daftar Akun Baru" : "Masuk ke Akun"}</h2>
            <div style={{width:"100%",
                        maxWidth:"500px",
                        background:"#fef2ec", 
                        borderRadius:"20px",  
                        padding:"20px"}}>
                <form className="masuk" 
                        onSubmit={handleSubmit} 
                        style={{display:"flex",
                                flexDirection:"column",
                                alignItems:"center",
                                gap: "20px"
                        }}  
                        > 
                    {isRegister&& 
                        <input
                            type='text'
                            name='nama'
                            value={form.nama}
                            onChange={handleChange}
                            placeholder='Nama Lengkap'
                            required
                            style={{width:"80%", height:"35px",background:"#d2fad2", border:"1px solid #3f703ebf", borderRadius:"10px", color:"#000"}}
                        />
                    }

                    <input 
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="E-mail"
                        required
                        style={{width:"80%", height:"35px",background:"#d2fad2", border:"1px solid #3f703ebf", borderRadius:"10px", color:"#000"}}
                    />

                    <input 
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        placeholder="Password"
                        required
                        style={{width:"80%", height:"35px", background:"#d2fad2", border:"1px solid #3f703ebf", borderRadius:"10px", color:"#000"}}
                    />

                    {isRegister&&
                        <input
                            type='password'
                            name='konfirpassword'
                            value={form.konfirpassword}
                            onChange={handleChange}
                            placeholder='Konfirmasi Password'
                            required
                            style={{width:"80%", height:"35px", background:"#d2fad2", border:"1px solid #3f703ebf", borderRadius:"10px", color:"#000"}}
                        />
                    }

                    {error && 
                        <p style={{color:"red", }}>
                            {error}
                        </p>
                    }

                    <button type="submit"
                            style={{padding:"5px", background:"#3f703ebf", color:"#fff", borderRadius:"5px"}}
                    >
                        {isRegister? "Daftar" : "Masuk"}
                    </button>
                </form>
                
                <p style={{color:"#000", fontSize:"13px"}}>{isRegister? "Sudah Punya Akun?" : "Belum Punya Akun?"}{' '}
                    <button type='button' 
                            onClick={toggleMode}
                            style={{background:"transparent",border:"none"}}>
                        {isRegister? "log-in di sini" : "daftar di sini"}
                    </button>
                </p>
            </div>
        </div>
    )


}
