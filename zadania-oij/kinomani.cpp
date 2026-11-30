// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kinomani (kin) - Letni obóz treningowy OIJ 2020, dzień 1

    Obserwacje:
    1. Filmy to przedziały [S, E) - kończący się film i zaczynający się w tej samej chwili nie kolidują.
       Potrzeba co najmniej tylu osób, ile filmów trwa jednocześnie w najgorszym momencie.
    2. Zachłannie: sortujemy filmy po początku i każdy dajemy osobie, która najwcześniej się zwolniła
       (kopiec po końcach), o ile zwolniła się do S; inaczej dokładamy nową osobę. Nowa osoba
       pojawia się tylko wtedy, gdy wszystkie dotychczasowe oglądają film trwający w chwili S,
       więc liczba osób = największa liczba filmów trwających naraz (optymalnie).
    3. Przy okazji zapisujemy listy filmów każdej osoby i je wypisujemy.
    Złożoność: O(N log N).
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
    vector<int> s(n), e(n), ord(n);
    for(int i = 0; i < n; i++) cin >> s[i] >> e[i];
    iota(ord.begin(), ord.end(), 0);
    sort(ord.begin(), ord.end(), [&](int a, int b){ return s[a] < s[b]; });

    vector<vector<int>> who; // filmy każdej osoby
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq; // (koniec, osoba)
    for(int f : ord){
        int p;
        if(!pq.empty() && pq.top().first <= s[f]){ p = pq.top().second; pq.pop(); } // ktoś jest wolny
        else{ p = who.size(); who.pb({}); }                                          // nowa osoba
        who[p].pb(f + 1);
        pq.push({e[f], p});
    }
    cout << who.size() << endl;
    for(auto &w : who){
        cout << w.size();
        for(int f : w) cout << ' ' << f;
        cout << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
