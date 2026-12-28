// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Stan to typy ostatnich k-1 tankowan (od najnowszego). Stacje x mozna dolozyc, gdy x nie ma w stanie.
// 2. W najlepszym rozwiazaniu miedzy dwoma kolejnymi tankowaniami moga lezec tylko typy z k-1 poprzednich i k-1 nastepnych tankowan, bo inny typ daloby sie wstawic i wydluzyc wynik.
// 3. Stad typ w stanie jest przydatny tylko, gdy nalezy do 11 ostatnio widzianych roznych typow (dla k = 5). Starsze stany usuwamy.
// 4. Trzymamy tablice dp[stan] dla 11 miejsc na typy i jednego pustego, czyli najwyzej 12^4 stanow, a kazda stacja aktualizuje ja w czasie O(12^4).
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

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

const int B = 12, NEG = -1000000;

void solve(){
    int n = rd(), m = rd(), k = rd();
    int P = 1; // liczba stanow bez najstarszego typu
    for(int i = 0; i < k - 2; i++) P *= B;
    // maska miejsc wystepujacych w stanie (miejsce 0 = brak typu)
    vector<int> mask(P * B, 0);
    for(int s = 0; s < P * B; s++){
        for(int x = s, i = 0; i < k - 1; i++, x /= B) mask[s] |= 1 << (x % B);
    }
    vector<int> dp(P * B, NEG), slot(m + 1, 0), who(B, 0), last(B, 0);
    dp[0] = 0;
    int res = 0;
    for(int i = 1; i <= n; i++){
        int x = rd();
        if(!slot[x]){
            // wolne lub najdawniej uzywane miejsce
            int s = 1;
            for(int j = 2; j < B; j++) if(last[j] < last[s]) s = j;
            if(who[s]){
                slot[who[s]] = 0;
                for(int t = 0; t < P * B; t++) if(mask[t] >> s & 1) dp[t] = NEG;
            }
            who[s] = x;
            slot[x] = s;
        }
        int s = slot[x];
        last[s] = i;
        // u = najnowsze k-2 typy, najstarszy typ wypada ze stanu
        for(int u = 0; u < P; u++){
            if(k > 2 && (mask[u * B] >> s & 1)) continue;
            int best = NEG;
            for(int t = 0; t < B; t++) if(t != s) best = max(best, dp[u * B + t]);
            int& y = dp[s * P + u];
            y = max(y, best + 1);
            res = max(res, y);
        }
    }
    cout << res << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
