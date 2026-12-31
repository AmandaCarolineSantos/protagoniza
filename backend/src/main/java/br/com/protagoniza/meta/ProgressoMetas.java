package br.com.protagoniza.meta;

record ProgressoMetas(long completed, long inProgress, long pending, long total, int percent) {

    ProgressoMetas(long completed, long total, int percent) {
        this(completed, 0L, Math.max(0L, total - completed), total, percent);
    }
}
