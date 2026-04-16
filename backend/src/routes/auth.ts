import { Router, Request, Response } from 'express';

const router = Router();

// Datos en memoria (temporal, solo para probar)
const usuarios = new Map();

// Registrar usuario
router.post('/register', (req: Request, res: Response) => {
  try {
    const { email, password, nombre, tipo } = req.body;

    if (!email || !password || !nombre) {
      return res.status(400).json({ error: 'Faltan datos: email, password, nombre' });
    }

    if (usuarios.has(email)) {
      return res.status(400).json({ error: 'El email ya está registrado' });
    }

    const nuevoUsuario = {
      id: Date.now().toString(),
      email,
      password, // Temporal: sin encriptar para pruebas
      nombre,
      tipo: tipo || 'IMPORTADOR'
    };

    usuarios.set(email, nuevoUsuario);

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      user: { id: nuevoUsuario.id, email: nuevoUsuario.email, nombre: nuevoUsuario.nombre }
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
});

// Iniciar sesión
router.post('/login', (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = usuarios.get(email);

    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    res.json({
      success: true,
      message: 'Login exitoso',
      user: { id: user.id, email: user.email, nombre: user.nombre }
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
});

// Health check
router.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;