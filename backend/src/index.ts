import express from 'express';

const app = express();
const PORT = 4000;

// Configuración CORS - Permite peticiones desde el frontend
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Credentials', 'true');
  
  // Manejar preflight requests
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());

// Endpoint de salud
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Servidor funcionando' });
});

// Endpoint para listar RFE
app.get('/api/rfe', (req, res) => {
  const rfes = [
    {
      id: '1',
      nombreComercial: 'RFE San Luis Potosí',
      ubicacion: 'San Luis Potosí',
      capacidadTotalM2: 10000,
      capacidadDisponibleM2: 3500,
      contacto: 'contacto@rfeslp.com'
    },
    {
      id: '2',
      nombreComercial: 'RFE Querétaro',
      ubicacion: 'Querétaro',
      capacidadTotalM2: 8000,
      capacidadDisponibleM2: 2000,
      contacto: 'contacto@rfequeretaro.com'
    },
    {
      id: '3',
      nombreComercial: 'RFE Monterrey',
      ubicacion: 'Monterrey',
      capacidadTotalM2: 15000,
      capacidadDisponibleM2: 7500,
      contacto: 'contacto@rfemonterrey.com'
    }
  ];
  res.json({ data: rfes });
});

app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log(`📋 Lista RFE: http://localhost:${PORT}/api/rfe`);
});