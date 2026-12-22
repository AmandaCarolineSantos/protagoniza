ALTER TABLE professional_profiles DROP CONSTRAINT professional_profiles_weekly_learning_hours_check;
ALTER TABLE professional_profiles ADD CONSTRAINT professional_profiles_weekly_learning_hours_check
    CHECK (weekly_learning_hours BETWEEN 0 AND 168);
