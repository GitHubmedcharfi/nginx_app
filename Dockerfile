FROM nginx:alpine
COPY nginx.conf /etc/nginx/nginx.conf
COPY public/ /site/
COPY images/ /site/images/
COPY food.json /site/food.json
USER nginx
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 CMD wget -q -O - http://127.0.0.1:8080/health || exit 1
ENTRYPOINT ["nginx","-g","daemon off;"]
