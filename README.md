## Installation

### 1. Créer un environnement virtuel

```bash
py -m venv .venv
.\.venv\Scripts\activate      # Windows
# source .venv/bin/activate   # macOS / Linux
```

### 2. Installer les dépendances

```bash
pip install -r requirements.txt
```

---

## Exécution

Le projet se lance en trois étapes.

### 1. Pipeline ETL + entraînement du modèle

Les fichiers de données pré-calculés (player_xfg_stats.csv et shots_data.csv) sont déjà inclus dans l'archive. Pour réentraîner le modèle XGBoost et régénérer les données :

* `player_xfg_stats.csv`
* `shots_data.csv`

```bash
py Main.py
```

---

### 2. Démarrer l’API FastAPI

```bash
py -m uvicorn api.main:app --reload --port 8080
```

API disponible sur : [http://127.0.0.1:8080](http://127.0.0.1:8080)



### 3. Lancer le front-end

Dans un nouveau terminal :

```bash
cd frontend
py -m http.server 5500
```

Puis ouvrir : [http://localhost:5500](http://localhost:5500)

---

## Utilisation

* Rechercher un joueur via la barre de recherche (autocomplete)
* Cliquer sur un joueur du leaderboard pour afficher son shot chart
* Filtrer par zone (Restricted Area, Mid-Range, 3 points, etc.)
* Visualiser le breakdown FG% vs xFG% par zone

---

