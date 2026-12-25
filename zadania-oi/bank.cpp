// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Klient i potrzebuje jeszcze m - w kazdej waluty. Gdy to dostanie i splaci calosc, gotowka banku rosnie o w.
// 2. Obsluzenie klienta nigdy nie szkodzi, wiec kolejnosc mozna wybierac zachlannie.
// 3. Kwoty ustalamy po kolei: najmniejsza x1, potem najmniejsza x2 przy tym x1 itd. (dalsze waluty bez limitu). Zadnej nie da sie wtedy zmniejszyc.
// 4. Dla waluty j bierzemy klientow, ktorych da sie obsluzyc w walutach 1..j-1, a wsrod nich tego z najmniejsza potrzeba waluty j. Jesli brakuje, zwiekszamy xj.
// 5. Klienci przechodza przez kopce: kopiec nr t jest ulozony wedlug potrzeby waluty t.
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

const int N = 8005;
int potrz[N][4], w[N][4];

void solve(){
    int n, x[4] = {0, 0, 0, 0};
    cin >> n;
    for(int i = 0; i < n; i++){
        for(int j = 0; j < 4; j++) cin >> potrz[i][j];
        for(int j = 0; j < 4; j++){
            cin >> w[i][j];
            potrz[i][j] -= w[i][j];
        }
    }
    for(int j = 0; j < 4; j++){
        priority_queue<pair<int,int>> q[4]; // (-potrzeba, klient)
        int mam[4] = {x[0], x[1], x[2], 0};
        for(int i = 0; i < n; i++) q[0].push({-potrz[i][0], i});
        for(int r = 0; r < n; r++){
            // klienci, ktorym starcza waluty t, ida do nastepnego kopca
            for(int t = 0; t < j; t++)
                while(!q[t].empty() && -q[t].top().first <= mam[t]){
                    int i = q[t].top().second;
                    q[t].pop();
                    q[t + 1].push({-potrz[i][t + 1], i});
                }
            int i = q[j].top().second;
            q[j].pop();
            int brak = max(0, potrz[i][j] - mam[j]);
            x[j] += brak;
            mam[j] += brak;
            for(int t = 0; t <= j; t++) mam[t] += w[i][t];
        }
    }
    cout << x[0] << ' ' << x[1] << ' ' << x[2] << ' ' << x[3] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
