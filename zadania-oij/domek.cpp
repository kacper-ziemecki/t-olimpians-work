// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Domek (dom) - XVIII OIJ, I etap

    Obserwacje:
    1. Śnieżynki spadają tylko pionowo, więc każdą kolumnę rozpatrujemy osobno.
    2. Idziemy kolumną od dołu i pamiętamy "dno" - najniższe wolne pole nad ostatnią przeszkodą.
       Znak # ustawia dno tuż nad sobą, a śnieżynka spada na dno, które przesuwa się o 1 w górę
       (kolejna śnieżynka zatrzyma się na tej, która już leży).
    3. Ostatni wiersz to same #, więc dno jest zawsze ustawione, zanim spotkamy śnieżynkę.
    Złożoność: O(N * M).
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
    int n, m;
    cin >> n >> m;
    vector<string> g(n);
    for(auto &w : g) cin >> w;

    for(int c = 0; c < m; c++){
        int dno = n - 1; // najniższe wolne pole (obs. 2)
        for(int r = n - 1; r >= 0; r--){
            if(g[r][c] == '#') dno = r - 1;
            else if(g[r][c] == '*'){
                g[r][c] = '.';   // najpierw zdejmujemy (dno może być tym samym polem)
                g[dno][c] = '*';
                dno--;
            }
        }
    }

    for(auto &w : g) cout << w << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
