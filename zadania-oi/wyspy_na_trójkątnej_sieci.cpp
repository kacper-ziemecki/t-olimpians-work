// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wysp do rozmiaru 10 jest malo (448 dla n = 10), wiec generujemy wszystkie: kazda wyspa rozmiaru n+1
//    powstaje z wyspy rozmiaru n przez dolozenie sasiedniego trojkata.
// 2. Wyspy przystajace maja ten sam kod - kod to najmniejsze leksykograficznie slowo
//    sposrod wszystkich przesuniec cyklicznych obiegu oraz obiegu odwroconego (odbicie lustrzane).
// 3. Brzeg obchodzimy krawedziami skierowanymi: krawedz trojkata jest brzegowa, gdy nie ma krawedzi przeciwnej.
//    W punkcie stycznosci skrecamy jak najmocniej w strone wnetrza - dzieki temu obieg jest jeden.
// 4. Odpowiedzi na zapytania sa wtedy gotowe w mapach: kod -> zbior trojkatow.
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

typedef array<int, 3> T; // trojkat (x, y, typ) lub krawedz (x, y, kierunek)
const int DX[] = {1, 0, -1, -1, 0, 1}, DY[] = {0, 1, 1, 0, -1, -1};

vector<T> krawedzie(T t){
    int x = t[0], y = t[1];
    if(!t[2]) return {{x, y, 0}, {x + 1, y, 2}, {x, y + 1, 4}};
    return {{x + 1, y, 1}, {x + 1, y + 1, 3}, {x, y + 1, 5}};
}

vector<T> sasiedzi(T t){
    int x = t[0], y = t[1];
    if(!t[2]) return {{x, y, 1}, {x - 1, y, 1}, {x, y - 1, 1}};
    return {{x, y, 0}, {x + 1, y, 0}, {x, y + 1, 0}};
}

// najmniejsze slowo sposrod przesuniec s i odwroconego s
string kanon(string s){
    string wyn = s;
    for(int r = 0; r < 2; r++){
        for(int i = 0; i < (int)s.size(); i++){
            rotate(s.begin(), s.begin() + 1, s.end());
            wyn = min(wyn, s);
        }
        reverse(s.begin(), s.end());
    }
    return wyn;
}

string kod(const set<T> &wyspa){
    set<T> E, B; // wszystkie krawedzie i krawedzie brzegowe
    for(T t : wyspa) for(T e : krawedzie(t)) E.insert(e);
    for(T e : E)
        if(!E.count({e[0] + DX[e[2]], e[1] + DY[e[2]], (e[2] + 3) % 6})) B.insert(e);
    T start = *B.begin(), e = start;
    string s;
    do{
        int x = e[0] + DX[e[2]], y = e[1] + DY[e[2]], k = 2;
        while(!B.count({x, y, (e[2] + k + 6) % 6})) k--; // najmocniejszy skret w strone wnetrza
        s += char('c' + k);
        e = {x, y, (e[2] + k + 6) % 6};
    } while(e != start);
    return kanon(s);
}

// dodaje do mapy m wszystkie wyspy powstale przez dolozenie jednego trojkata
void rozszerz(const set<T> &wyspa, map<string, set<T>> &m){
    for(T t : wyspa) for(T u : sasiedzi(t)) if(!wyspa.count(u)){
        set<T> nowa = wyspa;
        nowa.insert(u);
        m[kod(nowa)] = nowa;
    }
}

void wypisz(const map<string, set<T>> &m){
    cout << m.size() << endl;
    bool spacja = false;
    for(auto &p : m){
        if(spacja) cout << ' ';
        cout << p.first;
        spacja = true;
    }
    cout << endl;
}

void solve(){
    vector<map<string, set<T>>> w(11); // w[n] = wszystkie wyspy rozmiaru n
    w[1]["eee"] = {{0, 0, 0}};
    for(int n = 2; n <= 10; n++)
        for(auto &p : w[n - 1]) rozszerz(p.second, w[n]);

    int q;
    cin >> q;
    while(q--){
        char typ;
        cin >> typ;
        if(typ == 'N'){
            int n;
            cin >> n;
            wypisz(w[n]);
        }
        else{
            string s;
            cin >> s;
            s = kanon(s);
            map<string, set<T>> m;
            for(auto &mapa : w) if(mapa.count(s)) rozszerz(mapa[s], m);
            wypisz(m);
        }
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
