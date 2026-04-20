MAX_SHOT_DISTANCE = 35

TRAINING_SEASONS = [2022, 2023, 2024]

FEATURES_ALL = [
    'SHOT_DISTANCE',
    'SHOT_ANGLE',
    'time_pressure',
    'shot_distance_sq',
    'is_corner_3',
    'is_clutch',
    'creation_score',
    'QUARTER',
    'zone_basic_enc',
    'zone_range_enc',
    'position_enc',
]

MIN_SHOTS_PLAYER = 200
RANDOM_STATE = 42
CV_FOLDS = 5

XGB_PARAMS = {
    'n_estimators': 300,
    'learning_rate': 0.02012574620277875,
    'max_depth': 5,
    'subsample': 0.9869937893814524,
    'colsample_bytree': 0.6165292543805662,
    'eval_metric': 'logloss'
}
