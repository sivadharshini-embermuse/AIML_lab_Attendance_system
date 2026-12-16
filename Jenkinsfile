
pipeline {
    agent any

    tools {
        nodejs 'NodeJS-22'
    }
    
    stage('Install Dependencies') {
            steps {
                dir('frontend') {
                    bat 'npm ci'
                }
            }
        }

    stage('Build React Application') {
        steps {
            dir('frontend') {
                bat 'npm run build'
            }
        }
    }

    stage('Verify Build') {
        steps {
            dir('frontend') {
                bat 'if not exist dist\\index.html exit /b 1'
                echo 'React build successful!'
            }
        }
    }
    
    }
}
