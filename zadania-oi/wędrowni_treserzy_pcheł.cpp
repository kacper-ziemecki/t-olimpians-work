// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pytamy, czy dwa grafy funkcyjne sa izomorficzne. Kazdy to cykle z doczepionymi drzewami.
// 2. Ksztalt drzewa wyznacza posortowana lista ksztaltow dzieci. Rowne listy dostaja ten sam numer, wspolny dla obu grafow.
// 3. Drzewa zdejmujemy od lisci (stopien wejsciowy 0). To, co zostanie, to cykle.
// 4. Cykl to ciag numerow ksztaltow. Zapisujemy go od najmniejszego leksykograficznie obrotu.
// 5. Grafy sa takie same, gdy posortowane listy cykli sa rowne.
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

map<vector<int>, int> numer;

int ksztalt(vector<int> &dzieci){
    sort(dzieci.begin(), dzieci.end());
    return numer.insert({dzieci, numer.size()}).first->second;
}

// najmniejszy leksykograficznie obrot
void obroc(vector<int> &c){
    int n = c.size(), i = 0, j = 1, k = 0;
    while(i < n && j < n && k < n){
        int a = c[(i + k) % n], b = c[(j + k) % n];
        if(a == b){ k++; continue; }
        if(a > b) i += k + 1;
        else j += k + 1;
        if(i == j) j++;
        k = 0;
    }
    rotate(c.begin(), c.begin() + min(i, j), c.end());
}

vector<vector<int>> opis(int n){
    vector<int> f(n), st(n), kol, byl(n);
    for(int &x : f){
        cin >> x;
        st[--x]++;
    }
    vector<vector<int>> dzieci(n);
    for(int i = 0; i < n; i++) if(!st[i]) kol.pb(i);
    for(int i = 0; i < (int)kol.size(); i++){ // zdejmowanie lisci
        int v = kol[i];
        byl[v] = 1;
        dzieci[f[v]].pb(ksztalt(dzieci[v]));
        if(--st[f[v]] == 0) kol.pb(f[v]);
    }
    vector<vector<int>> wyn;
    for(int i = 0; i < n; i++) if(!byl[i]){
        vector<int> c;
        for(int v = i; !byl[v]; v = f[v]){
            byl[v] = 1;
            c.pb(ksztalt(dzieci[v]));
        }
        obroc(c);
        wyn.pb(c);
    }
    sort(wyn.begin(), wyn.end());
    return wyn;
}

void solve(){
    int d;
    cin >> d;
    while(d--){
        int n;
        cin >> n;
        numer.clear();
        auto a = opis(n), b = opis(n);
        cout << (a == b ? 'T' : 'N') << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
