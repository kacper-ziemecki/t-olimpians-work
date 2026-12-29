// Binary lifting: gora[j][v] to przełożony o 2^j szczebli wyżej. Poziomy w górę tylko maleją,
// więc skaczemy dopóki osoba po skoku nadal nie może przeczytać pisma — wtedy odpowiedzią jest jej przełożony.
#include <bits/stdc++.h>
using namespace std;

const int LOG = 18, N = 200001;
int gora[LOG][N], poziom[N];

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    gora[0][1] = 1;
    for (int i = 2; i <= n; i++) cin >> gora[0][i] >> poziom[i];
    for (int j = 1; j < LOG; j++)
        for (int v = 1; v <= n; v++) gora[j][v] = gora[j - 1][gora[j - 1][v]];

    while (m--) {
        int k, w;
        cin >> k >> w;
        if (poziom[k] > w) {
            for (int j = LOG - 1; j >= 0; j--)
                if (poziom[gora[j][k]] > w) k = gora[j][k];
            k = gora[0][k];
        }
        cout << k << "\n";
    }
    return 0;
}
