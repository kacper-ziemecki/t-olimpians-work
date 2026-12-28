// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Jesli prosta dzieli punkty tak, ze po kazdej stronie jest tyle samo rakiet co celow, to obie strony mozna rozwiazac osobno.
// 2. Ustawiamy punkty wedlug rzutu na kierunek pod katem k i bierzemy polowe najmniejszych. Niech g(k) = rakiety minus cele w tej polowie.
// 3. Po obrocie o 180 stopni g zmienia znak, a po drodze zmienia sie najwyzej o 2 naraz, wiec gdzies jest rowne 0.
// 4. Dobry kat znajdujemy wyszukiwaniem binarnym, a polowe punktow wybieramy liniowo (nth_element).
// 5. Zbior dzieli sie zawsze na pol, wiec glebokosc rekursji jest logarytmiczna.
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

struct pkt{
    int x, y, nr, kol; // kol: 1 = rakieta, -1 = cel
    double rzut;
    bool operator<(const pkt &o) const { return rzut < o.rzut; }
};
pkt t[20005];
int wyn[10005];

// ustawia e najmniejszych rzutow na poczatku i zwraca rakiety minus cele wsrod nich
int g(int l, int r, int e, double kat){
    double c = cos(kat), s = sin(kat);
    for(int i = l; i < r; i++) t[i].rzut = t[i].x * c + t[i].y * s;
    nth_element(t + l, t + l + e, t + r);
    int bil = 0;
    for(int i = l; i < l + e; i++) bil += t[i].kol;
    return bil;
}

void rozwiaz(int l, int r){ // punkty [l, r)
    int n = (r - l) / 2;
    if(n == 1){
        if(t[l].kol == 1) wyn[t[l].nr] = t[l + 1].nr;
        else wyn[t[l + 1].nr] = t[l].nr;
        return;
    }
    int e = n / 2 * 2; // parzysta liczba punktow po jednej stronie
    double a = 0.1234567, b = a + acos(-1.0);
    int znak = g(l, r, e, a);
    if(znak != 0){
        while(1){
            double s = (a + b) / 2;
            int x = g(l, r, e, s);
            if(x == 0) break;
            if((x > 0) == (znak > 0)) a = s;
            else b = s;
        }
    }
    rozwiaz(l, l + e);
    rozwiaz(l + e, r);
}

void solve(){
    int n;
    cin >> n;
    for(int i = 0; i < 2 * n; i++){
        cin >> t[i].x >> t[i].y;
        t[i].nr = i % n;
        t[i].kol = i < n ? 1 : -1;
    }
    rozwiaz(0, 2 * n);
    for(int i = 0; i < n; i++) cout << wyn[i] + 1 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
