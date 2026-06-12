import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from 'firebase/auth'
import { auth } from '../firebase/config'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const authIsReady = ref(false)

  async function login(email, senha) {
    const res = await signInWithEmailAndPassword(auth, email, senha)
    user.value = res.user
  }

  async function cadastrar(email, senha) {
    const res = await createUserWithEmailAndPassword(auth, email, senha)
    user.value = res.user
  }

  async function logout() {
    await signOut(auth)
    user.value = null
  }

  return { user, authIsReady, login, cadastrar, logout }
})