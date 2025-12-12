# Despliegue Frontend (Vercel)

## Variables de entorno
- `VITE_API_URL`: URL base del backend (ej. `https://<tu-backend-render>/api`)

## Comandos
- Build: `npm run build`
- Output: `dist`

## Notas
- El cliente Axios usa `VITE_API_URL` y agrega token `Bearer` cuando existe.
- `uploadService.getImageUrl(fileId)` construye URL de descarga con `VITE_API_URL`.
