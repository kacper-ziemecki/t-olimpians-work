// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Żabka i kamyczki (kamyczki) - VII OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Liczba skoków z A do B jest taka sama jak z B do A, więc zakładamy A < B.
    2. Zachłannie opłaca się skakać zawsze na najdalszy kamyk w zasięgu S (dalsza pozycja nigdy
       nie jest gorsza). Ponieważ o_i <= S, zawsze da się skoczyć dalej.
    3. nxt[i] (najdalszy kamyk w zasięgu) liczymy dwoma wskaźnikami, a skoki o 2^k - binary liftingiem.
       Dla pytania przesuwamy się, dopóki nie przekroczymy B - 1, i dodajemy ostatni skok.
    Złożoność: O((N + P) log N).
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

void solve(){
    int n;
    long long S;
    cin >> n >> S;
    vector<long long> poz(n, 0);
    for(int i = 1; i < n; i++){
        long long o;
        cin >> o;
        poz[i] = poz[i - 1] + o;
    }
    const int LOG = 17;
    vector<vector<int>> up(LOG, vector<int>(n));
    for(int i = 0, j = 0; i < n; i++){ // j - najdalszy kamyk w zasięgu kamyka i
        if(j < i) j = i;
        while(j + 1 < n && poz[j + 1] - poz[i] <= S) j++;
        up[0][i] = j;
    }
    for(int k = 1; k < LOG; k++)
        for(int i = 0; i < n; i++) up[k][i] = up[k - 1][up[k - 1][i]];
    int p;
    cin >> p;
    while(p--){
        int a, b;
        cin >> a >> b;
        a--; b--;
        if(a > b) swap(a, b);
        if(a == b){ cout << 0 << endl; continue; }
        int ile = 0, cur = a;
        for(int k = LOG - 1; k >= 0; k--)
            if(up[k][cur] < b){ cur = up[k][cur]; ile += 1 << k; }
        cout << ile + 1 << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
