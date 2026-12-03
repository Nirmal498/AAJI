import { useNavigate } from 'react-router-dom'
import type React from 'react'

const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate()
  return (
    <div>
      <h1>403 — Access Denied</h1>
      <p>You do not have permission to view this page.</p>
      <button
        type="button"
        onClick={() => {
          void navigate(-1)
        }}
      >
        Go Back
      </button>
    </div>
  )
}

export default UnauthorizedPage
