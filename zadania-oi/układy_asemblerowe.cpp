// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazdej wartosci nadajemy numer. Na poczatku rejestry maja 26 roznych numerow.
// 2. Dwie operacje daja zawsze to samo, gdy maja ten sam symbol i te same numery argumentow. Wtedy wystarcza jedna bramka.
// 3. Potrzebne sa tylko te bramki, od ktorych zalezy koncowa wartosc jakiegos rejestru.
// 4. Argumenty maja mniejsze numery niz wynik, wiec potrzebne bramki zaznaczamy od konca.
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
    vector<int> rej(26); // numer wartosci w kazdym rejestrze
    iota(rej.begin(), rej.end(), 0);
    map<array<int,3>, int> nr;                 // (operacja, argumenty) -> numer wartosci
    vector<pair<int,int>> arg(26, {-1, -1});   // argumenty bramki o danym numerze
    while(n--){
        string s;
        cin >> s;
        int a = rej[s[1] - 'a'], b = rej[s[2] - 'a'];
        array<int,3> op = {s[0], a, b};
        if(!nr.count(op)){ // nowa bramka
            nr[op] = arg.size();
            arg.pb({a, b});
        }
        rej[s[3] - 'a'] = nr[op];
    }
    vector<bool> potrzebna(arg.size());
    for(int v : rej) potrzebna[v] = 1;
    int wyn = 0;
    for(int v = (int)arg.size() - 1; v >= 26; v--) if(potrzebna[v]){
        wyn++;
        potrzebna[arg[v].first] = potrzebna[arg[v].second] = 1;
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
