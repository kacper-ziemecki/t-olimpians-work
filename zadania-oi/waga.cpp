// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Sortujemy odwazniki. Odwaznik a moze byc najciezszy w ukladzie w rownowadze, gdy z lzejszych (wczesniejszych) da sie zrobic roznice szalek rowna a.
// 2. Zbior osiagalnych roznic trzymamy w bitsecie. Nowy odwaznik mozna pominac, polozyc na jednej szalce lub na drugiej: S = S | (S << a) | (S >> a).
// 3. Dla kazdej roznicy pamietamy odwaznik, przy ktorym pojawila sie po raz pierwszy. Cofajac sie po tych odwaznikach, odtwarzamy uklad.
// 4. Bierzemy najciezszy odwaznik spelniajacy warunek 1. Jesli takiego nie ma, oba zbiory sa puste.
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

const int O = 50000;
bitset<2 * O + 1> S, nowe; // bit O + d - da sie uzyskac roznice d
int pier[2 * O + 1];       // numer odwaznika, przy ktorym roznica sie pojawila

void wypisz(const vector<int> &v){
    for(int i = 0; i < (int)v.size(); i++) cout << (i ? " " : "") << v[i];
    cout << endl;
}

void solve(){
    int n, naj = 0;
    cin >> n;
    vector<int> a(n + 1);
    for(int i = 1; i <= n; i++) cin >> a[i];
    sort(a.begin(), a.end());
    S[O] = 1;
    for(int i = 1; i <= n; i++){
        if(S[O + a[i]]) naj = i;
        nowe = ((S << a[i]) | (S >> a[i])) & ~S;
        for(int d = nowe._Find_first(); d <= 2 * O; d = nowe._Find_next(d)) pier[d] = i;
        S |= nowe;
    }
    vector<int> A, B;
    if(naj){
        // roznica B - A lzejszych odwaznikow ma byc rowna a[naj]
        A.pb(a[naj]);
        int d = O + a[naj];
        while(d != O){
            int j = pier[d], x = a[j];
            auto wczesniej = [&](int e){return e == O || (e >= 0 && e <= 2 * O && pier[e] && pier[e] < j);};
            if(wczesniej(d - x)){
                B.pb(x);
                d -= x;
            }
            else{
                A.pb(x);
                d += x;
            }
        }
    }
    cout << A.size() << ' ' << B.size() << endl;
    wypisz(A);
    wypisz(B);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
