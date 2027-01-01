# QHAna plugin runner with exactly the plugins needed for the musicology use case.
# The dependencies are installed at build time, so the containers start quickly.
FROM ghcr.io/ust-quantil/qhana-plugin-runner:main

ARG PLUGINS_REPO=https://github.com/UST-QuAntiL/qhana-plugin-runner.git
ARG PLUGINS_REF=0ccada9d336a4525decd91de2351a4a7d30915c8

RUN git init -q /tmp/plugins \
    && cd /tmp/plugins \
    && git fetch -q --depth 1 "$PLUGINS_REPO" "$PLUGINS_REF" \
    && git checkout -q FETCH_HEAD \
    && mkdir -p /app/plugins \
    && cp -r stable_plugins/classical_ml/data_preparation/music_feature_extractor \
             stable_plugins/classical_ml/scikit_ml/pca \
             stable_plugins/quantum_ml/pennylane_qiskit_ml/quantum_k_means \
             /app/plugins/ \
    && rm -rf /tmp/plugins

ENV PLUGIN_FOLDERS=/app/plugins
RUN python -m flask install
