// src/views/Chatbot.jsx
import React, { useState, useRef } from "react";
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Divider
} from "@mui/material";
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import SendIcon from '@mui/icons-material/Send';
import StopIcon from '@mui/icons-material/Stop';

/* ---- backend base URL ---- */
const API = "http://127.0.0.1:8000";

/* ------------------------------------------------------------------ */
/* Voice-recording helper hook (Web Audio API + Whisper endpoint)      */
/* ------------------------------------------------------------------ */
function useVoiceRecorder(onTranscript) {
  const mediaRecorderRef = useRef(null);
  const [recording, setRecording] = useState(false);

  /* start mic */
  async function start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks = [];
      mr.ondataavailable = e => chunks.push(e.data);
      mr.onstop = async () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        const fd = new FormData();
        fd.append("file", blob, "voice.webm");
        try {
          const res = await fetch(`${API}/voice/transcribe`, {
            method: "POST",
            body: fd,
          });
          const { text } = await res.json();
          onTranscript(text);
        } catch (err) {
          console.error("Transcription error:", err);
          onTranscript(""); // nothing
        }
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setRecording(true);
    } catch (err) {
      alert("Microphone access denied.");
      console.error(err);
    }
  }

  /* stop mic */
  function stop() {
    if (mediaRecorderRef.current) mediaRecorderRef.current.stop();
    setRecording(false);
  }

  return { recording, start, stop };
}

/* ------------------------------------------------------------------ */
/* Main component                                                     */
/* ------------------------------------------------------------------ */
export default function Chatbot() {
  // Dark theme detection - Initialize immediately to prevent flash
  const [isDarkTheme, setIsDarkTheme] = useState(() => {
    // Check immediately if dark theme is active
    return document.body.classList.contains('dark-theme');
  });

  React.useEffect(() => {
    const checkDarkTheme = () => {
      setIsDarkTheme(document.body.classList.contains('dark-theme'));
    };

    checkDarkTheme();
    const observer = new MutationObserver(checkDarkTheme);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, []);

  const [query, setQuery]       = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading]   = useState(false);

  /* voice recorder hook */
  const { recording, start, stop } = useVoiceRecorder((transcript) => {
    if (transcript) setQuery(transcript);
  });

  /* -------------------------------- api helpers ------------------- */
  const postUser = (text) => setMessages((m) => [...m, { role: "user", text }]);
  const postBot  = (text) => setMessages((m) => [...m, { role: "bot",  text }]);

  async function ask(text) {
    const url = new URL(`${API}/chat`);
    url.searchParams.set("message", text);
    const res = await fetch(url);
    if (!res.ok) throw new Error(await res.text());
    const { answer } = await res.json();
    return answer;
  }

  /* ---------------------------- send handler ---------------------- */
  async function handleSend() {
    const text = query.trim();
    if (!text) return;

    postUser(text);
    setQuery("");
    setLoading(true);

    try {
      const answer = await ask(text);
      postBot(answer);
    } catch (err) {
      console.error(err);
      postBot("⚠️ Error contacting server");
    } finally {
      setLoading(false);
    }
  }

  /* Enter key trigger */
  const onKeyPress = (e) => {
    if (e.key === "Enter") e.preventDefault() || handleSend();
  };

  /* ------------------------------- UI ----------------------------- */
  return (
    <Container maxWidth="xl" sx={{
      backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
      color: isDarkTheme ? "#ffffff" : "#333",
      minHeight: "100vh",
      padding: '20px',
      transition: "all 0.3s ease"
    }}>
      <Card sx={{
        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
        color: isDarkTheme ? "#ffffff" : "#333",
        border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
        borderRadius: "8px",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)"
      }}>
        <CardHeader sx={{
          py: 2,
          px: 3,
          borderBottom: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
        }}>
          <Typography variant="h5" sx={{
            fontWeight: 600,
            color: isDarkTheme ? "#ffffff" : "#333"
          }}>
            Chatbot
          </Typography>
        </CardHeader>

        <CardContent sx={{
          backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
          color: isDarkTheme ? "#ffffff" : "#333",
          minHeight: 600,
          p: 3
        }}>
          {/* Chat log */}
          <Paper sx={{
            backgroundColor: isDarkTheme ? "#4a4a4a" : "#f9f9f9",
            border: isDarkTheme ? "1px solid #555" : "1px solid #ddd",
            borderRadius: 2,
            padding: 2,
            height: 420,
            overflowY: "auto",
            marginBottom: 3,
            color: isDarkTheme ? "#ffffff" : "#333"
          }}>
            {messages.length === 0 && (
              <Typography sx={{ color: isDarkTheme ? "#cccccc" : "#777" }}>
                Say something…
              </Typography>
            )}
            {messages.map((m, i) => (
              <Box key={i} sx={{ mb: 1 }}>
                <Typography variant="body2" sx={{
                  fontWeight: 'bold',
                  color: m.role === "user" ? (isDarkTheme ? "#4FC3F7" : "#1976D2") : (isDarkTheme ? "#81C784" : "#388E3C")
                }}>
                  {m.role === "user" ? "You:" : "Bot:"}
                </Typography>
                <Typography variant="body2" sx={{
                  whiteSpace: "pre-wrap",
                  color: isDarkTheme ? "#ffffff" : "#333",
                  ml: 1
                }}>
                  {m.text}
                </Typography>
              </Box>
            ))}
          </Paper>

          {/* Input + buttons */}
          <Box component="form" onSubmit={(e) => e.preventDefault()}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={8}>
                <TextField
                  fullWidth
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyPress={onKeyPress}
                  placeholder="Type or use the mic…"
                  disabled={loading}
                  variant="outlined"
                  sx={{
                    '& .MuiInputLabel-root': {
                      color: isDarkTheme ? "#ffffff" : "#333"
                    },
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                      color: isDarkTheme ? "#ffffff" : "#333",
                      '& fieldset': {
                        borderColor: isDarkTheme ? "#666" : "#ccc"
                      },
                      '&:hover fieldset': {
                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                      }
                    }
                  }}
                />
              </Grid>

              {/* SEND button */}
              <Grid item xs={12} md={2}>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleSend}
                  disabled={loading}
                  startIcon={<SendIcon />}
                  sx={{
                    height: '56px',
                    bgcolor: loading ? '#cccccc' : '#1976D2',
                    '&:hover': {
                      bgcolor: loading ? '#cccccc' : '#1565C0'
                    },
                    '&:disabled': {
                      bgcolor: '#cccccc',
                      color: '#666666'
                    },
                    textTransform: 'none',
                    fontWeight: 'bold'
                  }}
                >
                  {loading ? "Thinking…" : "Send"}
                </Button>
              </Grid>

              {/* MIC button */}
              <Grid item xs={12} md={2}>
                <Button
                  fullWidth
                  variant={recording ? "contained" : "outlined"}
                  onClick={recording ? stop : start}
                  disabled={loading}
                  startIcon={recording ? <StopIcon /> : <MicIcon />}
                  sx={{
                    height: '56px',
                    bgcolor: recording ? '#f44336' : 'transparent',
                    color: recording ? '#ffffff' : (isDarkTheme ? '#4FC3F7' : '#1976D2'),
                    borderColor: recording ? '#f44336' : (isDarkTheme ? '#4FC3F7' : '#1976D2'),
                    '&:hover': {
                      bgcolor: recording ? '#d32f2f' : isDarkTheme ? 'rgba(79, 195, 247, 0.1)' : 'rgba(25, 118, 210, 0.04)',
                      borderColor: recording ? '#d32f2f' : isDarkTheme ? '#29B6F6' : '#1565C0'
                    },
                    '&:disabled': {
                      bgcolor: '#cccccc',
                      color: '#666666',
                      borderColor: '#cccccc'
                    },
                    textTransform: 'none',
                    fontWeight: 'bold'
                  }}
                  title={recording ? "Stop recording" : "Speak"}
                >
                  {recording ? "Stop" : "Mic"}
                </Button>
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
}
