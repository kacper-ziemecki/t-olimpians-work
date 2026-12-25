// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dla kazdego fragmentu slowa liczymy zbior genow, z ktorych moze on powstac (algorytm CYK).
//    Zbior to maska 26 bitow.
// 2. Fragment dzielimy na dwa krotsze: potrzebne sa geny X z regula X -> AB, gdzie A jest w masce lewej,
//    a B w masce prawej czesci.
// 3. Zeby nie przegladac par, dla kazdego A i kazdej maski polowy alfabetu mamy policzone z gory
//    wszystkie pasujace X. Maske prawa skladamy z dwoch polowek.
// 4. Potem dp: najmniejsza liczba supergenow dla prefiksu, gdzie ostatni kawalek powstaje z S.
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

const int P = 13, POL = (1 << P) - 1;
int reg[26][26];                    // maska genow X z regula X -> AB
int tab[26][2][1 << P];             // to samo dla A i maski mozliwych B (dolna i gorna polowa)
int maska[101][101];                // geny, z ktorych powstaje fragment [i, j)

void solve(){
    int n, k;
    cin >> n;
    while(n--){
        string r;
        cin >> r;
        reg[r[1] - 'A'][r[2] - 'A'] |= 1 << (r[0] - 'A');
    }
    for(int a = 0; a < 26; a++)
        for(int c = 0; c < 2; c++)
            for(int m = 1; m <= POL; m++)
                tab[a][c][m] = tab[a][c][m & (m - 1)] | reg[a][c * P + __builtin_ctz(m)];

    cin >> k;
    while(k--){
        string s;
        cin >> s;
        int d = s.size();
        for(int i = d - 1; i >= 0; i--){
            maska[i][i + 1] = 1 << (s[i] - 'A');
            for(int j = i + 2; j <= d; j++){
                int x = 0;
                for(int t = i + 1; t < j; t++){
                    int a = maska[i][t], b = maska[t][j];
                    if(b) for(; a; a &= a - 1){
                        int g = __builtin_ctz(a);
                        x |= tab[g][0][b & POL] | tab[g][1][b >> P];
                    }
                }
                maska[i][j] = x;
            }
        }

        vector<int> dp(d + 1, INT_MAX);     // ile supergenow na prefiks dlugosci j
        dp[0] = 0;
        for(int j = 1; j <= d; j++)
            for(int i = 0; i < j; i++)
                if(dp[i] != INT_MAX && (maska[i][j] >> ('S' - 'A') & 1)) dp[j] = min(dp[j], dp[i] + 1);
        if(dp[d] == INT_MAX) cout << "NIE" << endl;
        else cout << dp[d] << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
