
pipeline {
    agent any

    tools {
        nodejs 'NodeJS-22'
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'GitHub repository checkout completed'
            }
        }

        stage('Install Dependencies') {
            steps {
                dir('AIML_lab_Attendance_system-main/Frontend') {
                    bat 'npm install'
                }
            }
        }

        stage('Build React Application') {
            steps {
                dir('AIML_lab_Attendance_system-main/Frontend') {
                    bat 'npm run build'
                }
            }
        }

        stage('Verify Build') {
            steps {
                dir('AIML_lab_Attendance_system-main/Frontend') {
                    bat 'if not exist dist\\index.html exit /b 1'
                    echo 'React application build successful!'
                }
            }
        }
    }
}
