// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wielka firma (wielka) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Każdy wyróżniony ma wyróżnionego przełożonego (lub prezesa), a z podwładnych jednej osoby
       (także prezesa) wyróżniony jest najwyżej jeden - wyróżnieni tworzą ścieżkę w dół od prezesa.
    2. Oceny są dodatnie, więc szukamy ścieżki od korzenia o największej sumie.
    3. Przełożony ma mniejsze id, więc suma[v] = suma[szef[v]] + ocena[v] liczy się w kolejności id.
    Złożoność: O(N) na przypadek.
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
    int T;
    cin >> T;
    while(T--){
        int n;
        cin >> n;
        vector<int> szef(n + 1, 0);
        for(int v = 2; v <= n; v++) cin >> szef[v];
        vector<long long> suma(n + 1, 0);
        long long wynik = 0;
        for(int v = 2; v <= n; v++){
            long long o;
            cin >> o;
            suma[v] = suma[szef[v]] + o;
            wynik = max(wynik, suma[v]);
        }
        cout << wynik << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
