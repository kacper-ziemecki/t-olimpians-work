// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. W wierzcholku nieparzystego stopnia musi sie konczyc jakis sznurek, a kazdy sznurek ma 2 konce. Minimalna liczba sznurkow to (liczba wierzcholkow nieparzystego stopnia) / 2.
// 2. Najdluzszy sznurek szukamy binarnie: dla ustalonego L sprawdzamy drzewo od lisci do korzenia.
// 3. W wierzcholku mamy dlugosci sznurkow przychodzacych od synow. Laczymy je w pary o sumie <= L, a jeden idzie do ojca i chcemy, zeby byl jak najkrotszy.
// 4. Jesli liczba dlugosci ma zla parzystosc, to dodajemy sznurek dlugosci 0 (sznurek zaczyna sie albo konczy w tym wierzcholku).
// 5. Po posortowaniu laczymy najkrotszy z najdluzszym. Im dluzszy sznurek wyslemy do ojca, tym latwiej polaczyc reszte, wiec jego tez szukamy binarnie.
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

int n;
vector<int> g[10005], kol; // kol - kolejnosc od korzenia
int oj[10005], dl[10005];  // dl - dlugosc sznurka idacego do ojca

// czy da sie polaczyc w pary wszystkie dlugosci oprocz tej na pozycji bez
bool pary(const vector<int> &t, int bez, int L){
    int i = 0, j = (int)t.size() - 1;
    while(true){
        if(i == bez) i++;
        if(j == bez) j--;
        if(i >= j) return 1;
        if(t[i++] + t[j--] > L) return 0;
    }
}

bool ok(int L){
    for(int k = n - 1; k >= 0; k--){
        int v = kol[k];
        vector<int> t;
        for(int u : g[v]) if(u != oj[v]) t.pb(dl[u] + 1);
        if((t.size() % 2 == 0) != (v == 1)) t.pb(0); // korzen nic nie wysyla, wiec ma miec parzyscie wiele
        sort(t.begin(), t.end());
        if(v == 1) return pary(t, -1, L);
        int a = 0, b = t.size();
        while(a < b){
            int s = (a + b) / 2;
            if(pary(t, s, L)) b = s;
            else a = s + 1;
        }
        if(a == (int)t.size() || t[a] > L) return 0;
        dl[v] = t[a];
    }
    return 1;
}

void solve(){
    cin >> n;
    for(int i = 1; i < n; i++){
        int a, b;
        cin >> a >> b;
        g[a].pb(b);
        g[b].pb(a);
    }
    kol.pb(1);
    for(int i = 0; i < (int)kol.size(); i++)
        for(int u : g[kol[i]]) if(u != oj[kol[i]]) oj[u] = kol[i], kol.pb(u);
    int niep = 0;
    for(int i = 1; i <= n; i++) niep += g[i].size() % 2;
    int a = 1, b = n;
    while(a < b){
        int s = (a + b) / 2;
        if(ok(s)) b = s;
        else a = s + 1;
    }
    cout << niep / 2 << ' ' << a << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
