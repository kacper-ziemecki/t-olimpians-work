// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Antytrójkątowe pudełko (ant) - XV OIJ, III etap

    Obserwacje:
    1. Posortowany zbiór x_1 <= x_2 <= ... <= x_k nie zawiera trójkąta <=> dla każdego i
       x_i + x_{i+1} <= x_{i+2} (dla największego boku c najlepszą parą są dwa poprzednie).
    2. Stąd jedyne możliwe powtórzenie długości to x_1 = x_2 (wtedy x_3 >= 2 x_1);
       dalsze wyrazy rosną ściśle. Każdy wybór liczymy więc jako ciąg.
    3. DP: f[a][b] - liczba ciągów długości >= 2 kończących się na a <= b.
       Start: f[a][b] = 1 dla dostępnych a < b oraz a = b, gdy mamy >= 2 patyczki długości a.
       Przejście: f[b][c] += suma f[a][b] po a <= min(b, c - b), dla dostępnych c > b -
       przetwarzamy b rosnąco i liczymy sumy prefiksowe po a.
    4. Wynik = liczba dostępnych długości (pudełka 1-elementowe) + suma wszystkich f.
    Złożoność: O(M^2).
*/
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

const int MAXM = 1501;
long long f[MAXM][MAXM]; // f[a][b], a <= b

void solve(){
    int n, m;
    cin >> n >> m;
    vector<int> cnt(m + 1, 0);
    for(int i = 0; i < n; i++){ int x; cin >> x; cnt[x]++; }

    long long ans = 0;
    for(int a = 1; a <= m; a++){
        if(!cnt[a]) continue;
        ans++; // pudełko z jednym patyczkiem
        if(cnt[a] >= 2) f[a][a] = 1;
        for(int b = a + 1; b <= m; b++) if(cnt[b]) f[a][b] = 1;
    }
    vector<long long> pre(m + 1);
    for(int b = 1; b <= m; b++){
        if(!cnt[b]) continue;
        pre[0] = 0;
        for(int a = 1; a <= b; a++) pre[a] = pre[a - 1] + f[a][b]; // f[a][b] jest już kompletne
        ans += pre[b];
        for(int c = b + 1; c <= m; c++)
            if(cnt[c]) f[b][c] += pre[min(b, c - b)];
    }
    cout << ans << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
