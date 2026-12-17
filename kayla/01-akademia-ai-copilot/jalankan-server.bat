@echo off
cd /d "%~dp0"
echo Menjalankan server SkripsiMate di http://localhost:8000
echo (Jangan tutup jendela ini selama testing)
echo.
python -m http.server 8000
if errorlevel 1 (
  echo Python tidak ditemukan, mencoba 'py'...
  py -m http.server 8000
)
echo.
echo Server berhenti. Tekan sembarang tombol untuk menutup.
pause >nul
