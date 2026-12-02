# Data Model

<!-- sdlc:auto:start entities -->
### users

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| email | citext unique | False | — | False |
| password_hash | text | False | — | False |
| username | citext unique | False | — | False |
| display_name | varchar(80) | False | — | False |
| bio | varchar(300) | False | — | True |
| created_at | timestamptz | False | — | False |

### sessions

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| token | varchar(64) | True | — | False |
| user_id | uuid | False | users.id | False |
| created_at | timestamptz | False | — | False |
| expires_at | timestamptz | False | — | False |

### posts

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| author_id | uuid | False | users.id | False |
| text | varchar(500) | False | — | False |
| is_edited | boolean | False | — | False |
| created_at | timestamptz | False | — | False |
| updated_at | timestamptz | False | — | False |

### replies

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| post_id | uuid | False | posts.id | False |
| author_id | uuid | False | users.id | False |
| text | varchar(500) | False | — | False |
| created_at | timestamptz | False | — | False |

### likes

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| user_id | uuid | False | users.id | False |
| post_id | uuid | False | posts.id | False |
| created_at | timestamptz | False | — | False |

### follows

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| follower_id | uuid | False | users.id | False |
| followee_id | uuid | False | users.id | False |
| created_at | timestamptz | False | — | False |

### post_hashtags

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| post_id | uuid | True | posts.id | False |
| tag | citext | True | — | False |
<!-- sdlc:auto:end entities -->

<!-- sdlc:auto:start relationships -->
| Source | Target | Type |
|---|---|---|
| users | posts | one-to-many |
| users | sessions | one-to-many |
| posts | replies | one-to-many |
| users | replies | one-to-many |
| posts | likes | one-to-many |
| users | likes | one-to-many |
| users | follows | one-to-many |
| posts | post_hashtags | one-to-many |
<!-- sdlc:auto:end relationships -->

<!-- sdlc:auto:start er-diagram -->
```mermaid
erDiagram
  users {
    uuid id PK
    citext_unique email
    text password_hash
    citext_unique username
    varchar_80_ display_name
    varchar_300_ bio
    timestamptz created_at
  }
  sessions {
    varchar_64_ token PK
    uuid user_id FK
    timestamptz created_at
    timestamptz expires_at
  }
  posts {
    uuid id PK
    uuid author_id FK
    varchar_500_ text
    boolean is_edited
    timestamptz created_at
    timestamptz updated_at
  }
  replies {
    uuid id PK
    uuid post_id FK
    uuid author_id FK
    varchar_500_ text
    timestamptz created_at
  }
  likes {
    uuid id PK
    uuid user_id FK
    uuid post_id FK
    timestamptz created_at
  }
  follows {
    uuid id PK
    uuid follower_id FK
    uuid followee_id FK
    timestamptz created_at
  }
  post_hashtags {
    uuid post_id PK,FK
    citext tag PK
  }
  users ||--o{ posts : "one-to-many"
  users ||--o{ sessions : "one-to-many"
  posts ||--o{ replies : "one-to-many"
  users ||--o{ replies : "one-to-many"
  posts ||--o{ likes : "one-to-many"
  users ||--o{ likes : "one-to-many"
  users ||--o{ follows : "one-to-many"
  posts ||--o{ post_hashtags : "one-to-many"
```
<!-- sdlc:auto:end er-diagram -->
