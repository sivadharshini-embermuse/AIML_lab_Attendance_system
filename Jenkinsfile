pipeline {
    agent any

    tools {
        nodejs 'NodeJS-22'
    }

    triggers {
        pollSCM('H/5 * * * *')
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'GitHub repository checkout completed'
            }
        }

        stage('Install Dependencies') {
            steps {
                dir('Frontend') {
                    bat 'npm install'
                }
            }
        }

        stage('Lint') {
            steps {
                dir('Frontend') {
                    bat 'npm run lint'
                }
            }
        }
        stage('Test') {
            steps {
                dir('Frontend') {
                    bat 'npm test'
                }
            }
        }

        stage('Build React Application') {
            steps {
                dir('Frontend') {
                    bat 'npm run build'
                }
            }
        }

        stage('Verify Build') {
            steps {
                dir('Frontend') {
                    bat 'if not exist dist\\index.html exit /b 1'
                    echo 'React application build successful!'
                }
            }
        }
        stage('Deploy') {
            environment {
                VERCEL_TOKEN      = credentials('vercel-token')
                VERCEL_ORG_ID     = 'team_VQUBdwknK81bUeRamgtpWjrJ'
                VERCEL_PROJECT_ID = 'prj_kcJp8bnKFA9uPxhGidvFqejXMJ0m'
            }
            steps {
                bat 'npx vercel deploy --prod --yes --token=%VERCEL_TOKEN%'
            }
        }
    }

    post {
        success {
            archiveArtifacts artifacts: 'Frontend/dist/**', fingerprint: true
        }
        failure {
            echo 'Build failed! Check console output.'
        }
    }
}