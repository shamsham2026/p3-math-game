# p3-math-game — Google Cloud Run 用 Dockerfile（純靜態站）
# 用法（第一次，GCP 嗰邊做一次就得）：
#   gcloud run deploy p3-math-game --source . --region asia-east1 --allow-unauthenticated
# 之後每次推上 main，Cloud Build trigger（cloudbuild.yaml）會自動重新部署。
# nginx 靜態伺服 index.html + assets/css/js，聽 8080（Cloud Run 派 PORT=8080，
# nginx.conf 已寫死 listen 8080）。
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY . /usr/share/nginx/html
EXPOSE 8080
