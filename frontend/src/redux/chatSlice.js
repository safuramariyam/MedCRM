import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../services/api'

export const sendChatMessage = createAsyncThunk(
  'chat/send',
  async ({ message, history }, { rejectWithValue }) => {
    try {
      const res = await api.post('/chat/', {
        message,
        conversation_history: history,
      })
      return { userMessage: message, aiResponse: res.data }
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message)
    }
  }
)

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    messages: [
      {
        role: 'assistant',
        content: "👋 Hello! I'm MedRep AI, your intelligent CRM assistant. Tell me about your doctor visits, and I'll log them automatically. You can also ask me to search interactions, schedule follow-ups, or generate summaries!",
        timestamp: new Date().toISOString(),
      }
    ],
    loading: false,
    error: null,
  },
  reducers: {
    clearChat: (state) => {
      state.messages = [
        {
          role: 'assistant',
          content: "Chat cleared. How can I help you today?",
          timestamp: new Date().toISOString(),
        }
      ]
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendChatMessage.pending, (state, action) => {
        state.loading = true
        state.error = null
        state.messages.push({
          role: 'user',
          content: action.meta.arg.message,
          timestamp: new Date().toISOString(),
        })
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.loading = false
        const { aiResponse } = action.payload
        state.messages.push({
          role: 'assistant',
          content: aiResponse.response,
          tools_used: aiResponse.tools_used || [],
          timestamp: new Date().toISOString(),
        })
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
        state.messages.push({
          role: 'assistant',
          content: '❌ Failed to connect to AI. Please check your backend connection.',
          timestamp: new Date().toISOString(),
        })
      })
  },
})

export const { clearChat } = chatSlice.actions
export default chatSlice.reducer
