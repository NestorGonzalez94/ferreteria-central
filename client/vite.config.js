import react from '@vitejs/plugin-react'

const repository = process.env.GITHUB_REPOSITORY?.split('/')[1]

export default {
  plugins: [react()],
  base: repository ? `/${repository}/` : '/',
}
