// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Oczko (ocz) - XVI OIJ, I etap

    Obserwacje:
    1. Liczymy punkty gracza, traktując każdego asa jako 1.
    2. Co najwyżej jeden as może być wart 11 (dwa dałyby już 22 > 21). Jeśli gracz ma asa
       i suma + 10 <= 21, to dodajemy 10 - to zawsze korzystniejszy wariant.
    3. Gracze z wynikiem > 21 odpadają. Wygrywają wszyscy pozostali gracze z największym wynikiem
       (jeśli odpadli wszyscy, wygranych jest 0).
    Złożoność: O(N * długość ciągu).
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
    cin >> n;
    vector<int> pts(n);
    for(int i = 0; i < n; i++){
        string s;
        cin >> s;
        int sum = 0;
        bool ace = false;
        for(char c : s){
            if(c >= '2' && c <= '9') sum += c - '0';
            else if(c == 'A') sum += 1, ace = true; // as liczony na razie za 1 (obs. 1)
            else sum += 10;                         // T, J, Q, K
        }
        if(ace && sum + 10 <= 21) sum += 10; // jeden as za 11 (obs. 2)
        pts[i] = sum;
    }

    int best = -1; // najlepszy wynik bez fury
    for(int p : pts) if(p <= 21) best = max(best, p);
    vector<int> win;
    for(int i = 0; i < n; i++) if(pts[i] == best) win.pb(i + 1);

    cout << win.size() << endl;
    for(int i = 0; i < (int)win.size(); i++) cout << win[i] << (i + 1 < (int)win.size() ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
