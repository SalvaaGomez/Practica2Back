import express from "express";
import cors from "cors";
import axios from "axios";

type LD = {
    id?: number,
    filmName: string,
    rotationType: "CAV" | "CLV",
    region: string,
    lengthMinutes: number,
    videoFormat: "NTSC" | "PAL"
}

type LD_actualizacion = {
    filmName?: string,
    rotationType?: "CAV" | "CLV",
    region?: string,
    lengthMinutes?: number,
    videoFormat?: "NTSC" | "PAL"
}


let discos: LD[] = [
    { id: 1, filmName: "El cádillac rosa", rotationType: "CLV", region: "Region1", lengthMinutes: 122, videoFormat: "NTSC"},
    { id: 2, filmName: "El jinete pálido", rotationType: "CLV", region: "Region3", lengthMinutes: 116, videoFormat: "NTSC"}
];

const app = express();

app.use(cors());
app.use(express.json());

app.get("/ld", (req, res) => {
    res.json(discos);
});


app.get("/ld/:id", (req, res) => {
    const id:number = Number(req.params.id);
    const ld = discos.find(elem => elem.id == id);
    return ld ? res.json(ld) : res.status(404).json({ message: "Disco no encontrado" });
});


app.post("/ld", (req, res) => {
    const p = Array.isArray(discos) && discos[discos.length-1]?.id;
    const newID = p ? p + 1 : 1;

    const LD_actualizado : LD_actualizacion= {
        filmName: req.body.filmName,
        rotationType: req.body.rotationType,
        region: req.body.region,
        lengthMinutes: req.body.lengthMinutes,
        videoFormat: req.body.videoFormat
    }

    if (validarDatos(LD_actualizado, true)) {
        const nuevoLD: LD = {
            id: newID,
            ...req.body
        }
        discos.push(nuevoLD);
        res.status(201).json(nuevoLD);
    }else{
        return res.status(400).json({ message: "Disco incorrecto" });
    }   
});

app.put("/ld/:id", (req, res) => {
    const id:number = Number(req.params.id);
    const ld = discos.find(elem => elem.id == id);

    if(ld == undefined){
        return res.status(404).json({ message: "Disco no encontrado" });

    }else{

        const LD_actualizado : LD_actualizacion= {
            filmName: req.body.filmName,
            rotationType: req.body.rotationType,
            region: req.body.region,
            lengthMinutes: req.body.lengthMinutes,
            videoFormat: req.body.videoFormat
        }
        if (validarDatos(LD_actualizado, false)) {

            const camposAActualizar: Partial<LD> = Object.fromEntries(
                Object.entries(LD_actualizado).filter(([_, value]) => value !== undefined)
            );

            const ldActualizado:LD = updateLD(ld, camposAActualizar);
            discos = discos.map((elem) => elem.id == id ? ldActualizado : elem);
            res.status(200).json(ldActualizado);

        }else{
            return res.status(400).json({ message: "Disco incorrecto" });
        }
    }
   
});

function updateLD(ld: LD, camposActualizar: Partial<LD>) {
  return { ...ld, ...camposActualizar };
}

app.delete("/ld/:id", (req, res) => {
    const discoLength = discos.length;
    discos = discos.filter((elem) => elem.id != Number(req.params.id));
    
    if(discos.length === discoLength){
        return res.status(404).json({ message: "Disco no encontrado" });
    } else {
        res.status(200).json({ message: "Disco eliminado" });
    }
});

app.listen(3000, () => console.log("Servidor en http://localhost:3000"));

const validarDatos = (dato: LD_actualizacion, es_entero: boolean): boolean => {
    if (es_entero) {
        return !(!dato.filmName || !dato.rotationType || !dato.region || !dato.lengthMinutes || !dato.videoFormat 
                || typeof dato.filmName !== "string" || typeof dato.rotationType !== "string" || typeof dato.region !== "string" 
                || typeof dato.lengthMinutes !== "number" || typeof dato.videoFormat !== "string" 
                || !["NTSC", "PAL"].includes(dato.videoFormat) || !["CAV", "CLV"].includes(dato.rotationType));
    }else{
        return !((dato.filmName && typeof dato.filmName !== "string") || (dato.rotationType && (typeof dato.rotationType !== "string" || !["CAV", "CLV"].includes(dato.rotationType)))
                || (dato.region && typeof dato.region !== "string") || (dato.lengthMinutes && typeof dato.lengthMinutes !== "number") 
                || (dato.videoFormat && (typeof dato.videoFormat !== "string" || !["NTSC", "PAL"].includes(dato.videoFormat))));
    }
}

const testApi = async() => {
    try{
        console.log("Listado inicial:");
        console.log((await axios.get<LD>(`http://localhost:3000/ld`)).data);

        console.log("Hacemos post:");
        const disco: LD = { 
            filmName: "City Heat" ,
            rotationType: "CAV",
            region: "Region5",
            lengthMinutes: 97,
            videoFormat: "PAL"
        }
        await axios.post("http://localhost:3000/ld", disco);
        console.log((await axios.get<LD>(`http://localhost:3000/ld`)).data);


        console.log("Hacemos put:");
        const disco_otro: LD_actualizacion = { 
            filmName: "City Heat EDITADO",
            region: "EEUU",
            videoFormat: "NTSC"
        }
        await axios.put("http://localhost:3000/ld/3", disco_otro);
        console.log((await axios.get<LD>(`http://localhost:3000/ld`)).data);

        console.log("Hacemos delete:");
        await axios.delete("http://localhost:3000/ld/3");
        console.log((await axios.get<LD>(`http://localhost:3000/ld`)).data);

    }catch(err){
      if(axios.isAxiosError(err)) {
          console.log("Error en la petición: "+ err.response?.data.message);
      }else{
          console.log("Error general: "+ err);
      }
    }
}

setTimeout(() => {
    testApi();
}, 1000);
