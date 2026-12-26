pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '15'))
    }

    environment {
        PROJECT_NAME       = 'OnlineShopping-CI-CD'
        SONAR_PROJECT_KEY  = 'online-shopping-management-system'
        BACKEND_IMAGE      = 'osm-backend'
        FRONTEND_IMAGE     = 'osm-frontend'
        IMAGE_TAG          = "${env.BUILD_NUMBER}"
    }

    stages {
        stage('1. Checkout') {
            steps {
                checkout scm
                echo "Checked out branch ${env.GIT_BRANCH ?: 'main'} at commit ${env.GIT_COMMIT ?: 'local'}"
            }
        }

        stage('2. Frontend Dependency Installation') {
            steps {
                dir('frontend') {
                    sh 'npm ci'
                }
            }
        }

        stage('3. Frontend Linting') {
            steps {
                dir('frontend') {
                    sh 'npm run lint'
                }
            }
        }

        stage('4. Frontend Unit Tests & Build') {
            steps {
                dir('frontend') {
                    sh 'npm run test'
                    sh 'npm run build'
                }
            }
        }

        stage('5. Backend Build Validation') {
            steps {
                dir('backend') {
                    sh 'chmod +x mvnw && ./mvnw clean compile test-compile -B'
                }
            }
        }

        stage('6. Backend Unit Tests') {
            steps {
                dir('backend') {
                    sh './mvnw test -B'
                }
            }
            post {
                always {
                    junit allowEmptyResults: false, testResults: 'backend/target/surefire-reports/*.xml'
                }
            }
        }

        stage('7. Backend Integration Tests & JaCoCo') {
            steps {
                dir('backend') {
                    sh './mvnw verify -DskipUnitTests -B'
                }
            }
            post {
                always {
                    junit allowEmptyResults: false, testResults: 'backend/target/failsafe-reports/*.xml'
                }
            }
        }

        stage('8. SonarQube Analysis') {
            steps {
                withCredentials([string(credentialsId: 'osm-sonar-token', variable: 'SONAR_AUTH_TOKEN')]) {
                    withSonarQubeEnv('SonarQube') {
                        sh '''
                          sonar-scanner \
                            -Dsonar.projectKey=${SONAR_PROJECT_KEY} \
                            -Dsonar.token=${SONAR_AUTH_TOKEN}
                        '''
                    }
                }
            }
        }

        stage('9. SonarQube Quality Gate') {
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('10. Docker Image Build') {
            steps {
                sh "docker build -t ${BACKEND_IMAGE}:${IMAGE_TAG} -t ${BACKEND_IMAGE}:latest ./backend"
                sh "docker build -t ${FRONTEND_IMAGE}:${IMAGE_TAG} -t ${FRONTEND_IMAGE}:latest ./frontend"
            }
        }

        stage('11. Docker Image Validation') {
            steps {
                sh 'docker image inspect osm-backend:${IMAGE_TAG} >/dev/null'
                sh 'docker image inspect osm-frontend:${IMAGE_TAG} >/dev/null'
                sh 'docker compose -f docker/docker-compose.yml config -q || true'
            }
        }

        stage('12. Deployment') {
            when {
                branch 'main'
            }
            steps {
                withCredentials([
                    string(credentialsId: 'osm-render-deploy-hook', variable: 'RENDER_DEPLOY_HOOK'),
                    string(credentialsId: 'osm-vercel-token', variable: 'VERCEL_TOKEN'),
                    string(credentialsId: 'osm-vercel-org-id', variable: 'VERCEL_ORG_ID'),
                    string(credentialsId: 'osm-vercel-project-id', variable: 'VERCEL_PROJECT_ID')
                ]) {
                    sh '''
                      set -e
                      curl -fsSL -X POST "${RENDER_DEPLOY_HOOK}"
                      npx --yes vercel@latest pull --yes --environment=production --token="${VERCEL_TOKEN}" --cwd frontend
                      npx --yes vercel@latest deploy --prod --yes --token="${VERCEL_TOKEN}" --cwd frontend
                    '''
                }
            }
        }

        stage('13. Application Health Check') {
            when {
                branch 'main'
            }
            steps {
                withCredentials([
                    string(credentialsId: 'osm-backend-health-url', variable: 'BACKEND_HEALTH_URL'),
                    string(credentialsId: 'osm-frontend-url', variable: 'FRONTEND_URL')
                ]) {
                    sh '''
                      set -e
                      for i in $(seq 1 12); do
                        if curl -fsSL "${BACKEND_HEALTH_URL}" | grep -q '"status":"UP"'; then
                          echo "Backend health check passed."
                          break
                        fi
                        sleep 10
                      done
                      curl -fsSL -o /dev/null "${FRONTEND_URL}"
                      echo "Frontend availability verified."
                    '''
                }
            }
        }

        stage('14. Portfolio Auto-Update Dispatch') {
            when {
                branch 'main'
            }
            steps {
                withCredentials([
                    string(credentialsId: 'PORTFOLIO_REPO_TOKEN', variable: 'PORTFOLIO_TOKEN'),
                    string(credentialsId: 'osm-frontend-url', variable: 'LIVE_URL')
                ]) {
                    sh '''
                      set -e
                      curl -fsSL -X POST \
                        -H "Accept: application/vnd.github+json" \
                        -H "Authorization: Bearer ${PORTFOLIO_TOKEN}" \
                        https://api.github.com/repos/suryatejayadav8/suryateja-portfolio/dispatches \
                        -d "{\"event_type\":\"project-deployed\",\"client_payload\":{\"repoName\":\"online-shopping-management-system\",\"title\":\"Online Shopping Management System | Java Full Stack & DevOps CI/CD\",\"liveUrl\":\"${LIVE_URL}\",\"githubUrl\":\"https://github.com/suryatejayadav8/online-shopping-management-system\"}}"
                    '''
                }
            }
        }
    }

    post {
        success {
            echo "Pipeline ${PROJECT_NAME} #${BUILD_NUMBER} completed successfully."
        }
        failure {
            echo "Pipeline ${PROJECT_NAME} #${BUILD_NUMBER} failed. Deployment aborted."
        }
    }
}
